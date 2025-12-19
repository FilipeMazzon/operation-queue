## Description

A project to add operation data handling large volumes of data with event-driven architecture using NestJS, MongoDB, and Redis.


In this project, instead of writing data directly to the MongoDB database upon receiving a request, we use a message queue (powered by Redis).
This event-driven approach offers significant advantages in performance, scalability, and reliability, especially for applications designed to handle high volumes of data.
The Problem with Direct Database Inserts

When a service writes directly to a database, it becomes tightly coupled to that database's performance and availability. 
In a high-traffic scenario, this can lead to several issues:
Performance Bottlenecks: Databases can become a bottleneck under heavy write loads. This can slow down the entire application, affecting not only new data creation but also read operations. The user has to wait for the database write to complete before receiving a response.
Poor Scalability: Scaling a database is often complex and expensive. If you experience a sudden spike in traffic, the database might not be able to keep up, leading to failed requests.
Lack of Resilience: If the database is temporarily unavailable for any reason (maintenance, network issues, etc.), any incoming request to create data will fail. This results in data loss and a poor user experience.
The Solution: A Message Queue
By introducing a message queue between the request-handling service (operation-producer) and the database-writing service (operation-consumer), we decouple the components and solve the problems above.
Improved Performance and Responsiveness: The operation-producer's only job is to receive a request, validate it, and place a "create operation" job into the Redis queue. Writing to an in-memory queue like Redis is extremely fast. The producer can then immediately send a 202 Accepted response to the client, confirming the request has been received for processing. This makes the API feel incredibly responsive.
Enhanced Scalability: The producer and consumer services can be scaled independently. If there's a surge in incoming requests, we can scale up the operation-producer to handle them. If the queue starts to fill up, we can simply add more instances of the operation-consumer to process the jobs faster, without affecting the producer or the user-facing API.
Increased Reliability and Fault Tolerance: The queue acts as a durable buffer. If the operation-consumer or the MongoDB database goes down, the jobs remain safely in the Redis queue. Once the services are back online, the consumer can resume processing the jobs right where it left off, ensuring no data is lost. This makes the entire system much more resilient to failures.
Load Smoothing: The queue naturally smooths out traffic spikes. A sudden burst of 10,000 requests won't overwhelm the database. Instead, 10,000 jobs will be added to the queue, and the consumers will process them at a steady, manageable pace that the database can handle without performance degradation.
In summary, using a queue-based architecture allows our system to be faster, more scalable, and significantly more reliable than a traditional direct-to-database approach.

## Project setup Locally

create a .env file following the .env.example file
install mongodb and redis
```bash
$ npm install
nest start operation-producer 
nest start operation-consumer
```

## run over docker

```bash
  docker-compose up -d --build
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.
