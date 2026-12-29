import client from "prom-client";

export const http_requests_total = new client.Counter({
  name: "http_requests_total",
  help: "Total HTTP requests",
  labelNames: ["method", "route", "status_code"],
});

export const http_request_duration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request duration",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.1, 0.3, 0.5, 1, 2, 5],
});

export const http_requests_in_progress = new client.Gauge({
  name: "http_requests_in_progress",
  help: "Currently processing HTTP requests",
  labelNames: ["method"],
});

export const metrics_handler = async (_req, res) => {
  res.set("Content-Type", client.register.contentType);
  res.end(await client.register.metrics());
};

const metrics_middleware = (req, res, next) => {
  const start_time = process.hrtime();

  http_requests_in_progress.inc({
    method: req.method,
  });

  res.on("finish", () => {
    const [seconds, nanoseconds] = process.hrtime(start_time);

    const duration = seconds + nanoseconds / 1e9;

    const route = req.route ? `${req.baseUrl}${req.route.path}` : req.path;

    const labels = {
      method: req.method,
      route,
      status_code: res.statusCode,
    };

    http_requests_total.inc(labels);

    http_request_duration.observe(labels, duration);

    http_requests_in_progress.dec({
      method: req.method,
    });
  });

  next();
};

export default metrics_middleware;
