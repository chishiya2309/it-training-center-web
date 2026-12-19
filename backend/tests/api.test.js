import { describe, it, before, after, mock } from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";
import { Center } from "../src/models/Center.js";
import { Course } from "../src/models/Course.js";
import { Counter } from "../src/models/Counter.js";
import { centerInfo } from "../src/data/center.js";
import { courses as seedCourses } from "../src/data/courses.js";

let server;
let baseUrl;
let courseDocs = [];
let seqCounter = 9;

function makeCourseDoc(raw) {
  const doc = new Course(raw);
  doc.validateSync();
  doc.save = async function saveStub() {
    this.validateSync();
    return this;
  };
  return doc;
}

before(async () => {
  courseDocs = seedCourses.map(makeCourseDoc);
  seqCounter = seedCourses.reduce((m, c) => Math.max(m, c.id), 0);

  const centerDoc = new Center(centerInfo);

  mock.method(Center, "findOne", async () => centerDoc);

  mock.method(Course, "find", (filter = {}) => {
    const filtered = courseDocs.filter((doc) => {
      if (filter.status !== undefined && doc.status !== filter.status) {
        return false;
      }
      if (filter.normalizedName?.$regex) {
        const re = new RegExp(
          filter.normalizedName.$regex,
          filter.normalizedName.$options || ""
        );
        if (!re.test(doc.normalizedName)) return false;
      }
      return true;
    });
    return {
      sort: async () => [...filtered].sort((a, b) => a.id - b.id)
    };
  });

  mock.method(Course, "findOne", async (query = {}) => {
    return courseDocs.find((d) => d.id === query.id) || null;
  });

  mock.method(Course, "create", async (payload) => {
    const doc = makeCourseDoc(payload);
    courseDocs.push(doc);
    return doc;
  });

  mock.method(Course, "findOneAndDelete", async (query = {}) => {
    const idx = courseDocs.findIndex((d) => d.id === query.id);
    if (idx === -1) return null;
    const [removed] = courseDocs.splice(idx, 1);
    return removed;
  });

  mock.method(Counter, "findOneAndUpdate", async () => {
    seqCounter += 1;
    return { _id: "courseId", seq: seqCounter };
  });

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  mock.restoreAll();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

async function requestJson(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });
  const body = await res.json();
  return { status: res.status, body };
}

describe("IT Training Center Backend API (MongoDB + CRUD)", () => {
  it("GET /health returns 200 and MongoDB storage metadata", async () => {
    const { status, body } = await requestJson("/health");
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.status, "OK");
    assert.equal(body.storage, "mongodb");
    assert.ok(body.database);
  });

  it("GET /api/center returns required center fields without _id", async () => {
    const { status, body } = await requestJson("/api/center");
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(typeof body.data.name, "string");
    assert.equal(typeof body.data.address, "string");
    assert.equal(typeof body.data.phone, "string");
    assert.equal(typeof body.data.email, "string");
    assert.equal(body.data._id, undefined);
  });

  it("GET /api/courses returns all courses with all 6 required fields", async () => {
    const { status, body } = await requestJson("/api/courses");
    assert.equal(status, 200);
    assert.equal(body.total, 9);

    for (const course of body.data) {
      assert.equal(typeof course.id, "number");
      assert.equal(typeof course.courseName, "string");
      assert.equal(typeof course.duration, "number");
      assert.equal(typeof course.tuition, "number");
      assert.equal(typeof course.description, "string");
      assert.equal(typeof course.status, "boolean");
      assert.equal(course._id, undefined);
    }
  });

  it("GET /api/courses?status=true and ?openOnly=true filter open courses", async () => {
    const res1 = await requestJson("/api/courses?status=true");
    const res2 = await requestJson("/api/courses?openOnly=true");
    assert.equal(res1.status, 200);
    assert.equal(res1.body.total, 7);
    assert.ok(res1.body.data.every((c) => c.status === true));
    assert.equal(res2.body.total, 7);
  });

  it("GET /api/courses?status=invalid returns 400", async () => {
    const { status, body } = await requestJson("/api/courses?status=invalid");
    assert.equal(status, 400);
    assert.equal(body.success, false);
  });

  it("GET /api/courses/:id returns detail, 404 when missing, 400 when invalid", async () => {
    const ok = await requestJson("/api/courses/1");
    assert.equal(ok.status, 200);
    assert.equal(ok.body.data.id, 1);

    const notFound = await requestJson("/api/courses/9999");
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body.success, false);

    for (const badId of ["abc", "-1", "1.5", "1abc", "0"]) {
      const bad = await requestJson(`/api/courses/${badId}`);
      assert.equal(bad.status, 400, `Expected 400 for id=${badId}`);
    }
  });

  it("GET /api/courses/search handles case-insensitivity, Vietnamese diacritics, and C++", async () => {
    const reactRes = await requestJson("/api/courses/search?name=react");
    assert.equal(reactRes.status, 200);
    assert.equal(reactRes.body.total, 2);

    const diacriticRes = await requestJson("/api/courses/search?name=lap%20trinh");
    assert.equal(diacriticRes.status, 200);
    assert.ok(diacriticRes.body.total >= 2);

    const cppRes = await requestJson("/api/courses/search?name=C%2B%2B");
    assert.equal(cppRes.status, 200);
    assert.equal(cppRes.body.total, 1);

    const missingName = await requestJson("/api/courses/search");
    assert.equal(missingName.status, 400);
  });

  it("POST / PUT / DELETE /api/courses full CRUD lifecycle", async () => {
    // Invalid create -> 400
    const badCreate = await requestJson("/api/courses", {
      method: "POST",
      body: JSON.stringify({ courseName: "", duration: -5, tuition: -1 })
    });
    assert.equal(badCreate.status, 400);

    // Valid create -> 201 with auto-increment id = 10
    const created = await requestJson("/api/courses", {
      method: "POST",
      body: JSON.stringify({
        courseName: "Lập trình TypeScript & Next.js",
        duration: 45,
        tuition: 4800000,
        description: "Xây dựng ứng dụng web với TypeScript và Next.js.",
        status: true,
        category: "Frontend",
        syllabus: ["TypeScript cơ bản", "Next.js App Router"]
      })
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.id, 10);

    // Search newly created course by diacritic-less Vietnamese
    const searchNew = await requestJson("/api/courses/search?name=typescript");
    assert.equal(searchNew.status, 200);
    assert.equal(searchNew.body.total, 1);

    // Update course -> 200
    const updated = await requestJson("/api/courses/10", {
      method: "PUT",
      body: JSON.stringify({
        courseName: "TypeScript & Next.js nâng cao",
        tuition: 5200000,
        status: false
      })
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.tuition, 5200000);
    assert.equal(updated.body.data.status, false);

    // Delete course -> 200, then GET -> 404
    const deleted = await requestJson("/api/courses/10", { method: "DELETE" });
    assert.equal(deleted.status, 200);
    assert.equal(deleted.body.success, true);

    const afterDelete = await requestJson("/api/courses/10");
    assert.equal(afterDelete.status, 404);
  });
});
