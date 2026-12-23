// An error with an HTTP status, e.g. throw new AppError(404, "Not found").
export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
