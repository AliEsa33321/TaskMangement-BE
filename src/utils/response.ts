export function ok(res: any, data: any, meta?: any) {
  res.json({ success: true, data, ...(meta ? { meta } : {}) });
}
export function created(res: any, data: any) {
  res.status(201).json({ success: true, data });
}
export function noContent(res: any) {
  res.status(204).end();
}
export function fail(
  res: any,
  status: number,
  message: string,
  code?: string,
  details?: any[]
) {
  res
    .status(status)
    .json({
      success: false,
      message,
      ...(code ? { code } : {}),
      ...(details ? { details } : {}),
    });
}
