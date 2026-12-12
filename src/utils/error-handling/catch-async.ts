import type { RequestHandler } from "express";

export const catchAsync = <P = Record<string, string>>(
  fn: RequestHandler<P>,
): RequestHandler<P> => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  
  };
};
// a breif note about what this fuction is and why it exists
//this is a middleware which is used to safely execute asynchronous fucntions
//  and handle theri errors.
//if an error occurs in between the execution of the asynchronous funcction
//  then it is handled and passed to express global error handler
