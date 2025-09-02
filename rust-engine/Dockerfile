# Stage 1: Build the release binary
FROM rust:1.78 AS builder

WORKDIR /usr/src/app

# Copy all source code
COPY . .

# Build the release binary
RUN cargo build --release

# Stage 2: Create a minimal final image
FROM debian:bullseye-slim

# Copy the compiled binary from the builder stage
COPY --from=builder /usr/src/app/target/release/rust-engine /usr/local/bin/rust-engine

# Set the binary as the entrypoint
CMD ["rust-engine"]
