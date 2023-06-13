FROM node:18.16.0-alpine

RUN yarn i -g maildev@2.0.5

CMD maildev
