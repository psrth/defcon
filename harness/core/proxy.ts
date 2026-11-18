// The one opening in a sandbox's network: a proxy that reaches package registries and nothing else.
import { connect, createServer } from "node:net";

export const REGISTRIES = [
  "registry.npmjs.org",
  "pypi.org",
  "files.pythonhosted.org",
  "deb.debian.org",
  "security.debian.org",
  "crates.io",
  "static.crates.io",
  "index.crates.io",
  "proxy.golang.org",
  "sum.golang.org",
  "rubygems.org",
  "repo.maven.apache.org",
];

// `allow` is told which agent is asking, from the token in the proxy address it was given.
export function serve(port: number, host: string, allow: (token: string, registry: string) => boolean) {
  return createServer((client) => {
    client.on("error", () => {});
    client.once("data", (head) => {
      const text = head.toString("latin1");
      const [method, target] = text.split(" ", 2);
      const token = Buffer.from(/^proxy-authorization: basic (\S+)/im.exec(text)?.[1] ?? "", "base64").toString().split(":")[0];
      const tunnel = method === "CONNECT";
      const url = tunnel ? URL.parse(`https://${target}`) : URL.parse(target ?? "");
      // A client that sent no token is asked for one, and well-behaved clients then retry with it.
      if (!token) return client.end('HTTP/1.1 407 Proxy Authentication Required\r\nProxy-Authenticate: Basic realm="defcon"\r\nContent-Length: 0\r\n\r\n');
      if (!url || url.port || url.protocol !== (tunnel ? "https:" : "http:") || !REGISTRIES.includes(url.hostname) || !allow(token, url.hostname)) {
        return client.end("HTTP/1.1 403 Forbidden\r\n\r\n");
      }
      const upstream = connect(tunnel ? 443 : 80, url.hostname, () => {
        if (tunnel) client.write("HTTP/1.1 200 OK\r\n\r\n");
        // The agent's token must not travel on to the registry.
        else upstream.write(text.replace(/^proxy-authorization:.*\r\n/im, ""), "latin1");
        client.pipe(upstream).pipe(client);
      });
      upstream.on("error", () => client.destroy());
      client.on("close", () => upstream.destroy());
    });
  }).listen(port, host);
}
