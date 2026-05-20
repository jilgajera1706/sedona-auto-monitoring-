# syntax=docker/dockerfile:experimental
# Build: DOCKER_BUILDKIT=1 docker build --ssh default -t auto-monitoring .

FROM node:20-alpine

# Creates a non-root-user.
RUN addgroup -S mvr && adduser -S -g mvr mvr

ENV APP=/home/mvr

# Install openssh-client and git (Require because we are using private repo)
RUN apk add --no-cache bash

WORKDIR $APP

# copy package.json file
ADD ./package.json .

# Install node modules
RUN npm install

# Copy config and src
ADD ./config ./config
ADD ./src ./src
ADD ./crons ./crons

ENV NODE_ENV=production

CMD ["node", "crons/sedona-auto-monitoring.js"]
