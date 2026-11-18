# The image every local sandbox runs. The relay that joins the sandbox network to the harness uses it too.
FROM oven/bun:1.4.2-debian
# Node comes from the Node image: Debian's npm is too old to identify itself to the package proxy.
COPY --from=node:22-bookworm-slim /usr/local/bin/node /usr/local/bin/
COPY --from=node:22-bookworm-slim /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
 && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx \
 && apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl git socat python3 python3-pip python3-venv build-essential \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /work
