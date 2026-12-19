import { Center } from "../models/Center.js";
import { centerInfo as defaultCenter } from "../data/center.js";

export async function getCenterInfo(req, res, next) {
  try {
    let center = await Center.findOne();
    if (!center) {
      center = await Center.create(defaultCenter);
    }

    return res.status(200).json({
      success: true,
      data: center
    });
  } catch (err) {
    return next(err);
  }
}
