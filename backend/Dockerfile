FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY src ./src

# Expose port
EXPOSE 8080

# Note: Rulang runtime needs to be available
# This assumes Rulang is installed globally or in a parent directory
CMD ["node", "/rulang/dist/index.js", "src/main.ru"]
