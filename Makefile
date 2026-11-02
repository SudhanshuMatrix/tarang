.PHONY: all dev build preview install clean help

# Default target
all: dev

# Run development server
dev:
	npm run dev

# Build for production
build:
	npm run build

# Preview production build locally
preview:
	npm run preview

# Install dependencies
install:
	npm install

# Clean build artifacts
clean:
	rm -rf dist node_modules

# Help target
help:
	@echo "Available commands:"
	@echo "  make dev      - Start Vite development server (default)"
	@echo "  make build    - Build production assets in dist/"
	@echo "  make preview  - Preview production build"
	@echo "  make install  - Install npm dependencies"
	@echo "  make clean    - Remove build artifacts and node_modules"
