FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /app

COPY pom.xml .

RUN mvn -B dependency:go-offline

COPY src ./src

RUN mvn -B clean package -DskipTests

FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=build /app/target/smartprep-2.0.0.jar app.jar

ENV PORT=10000
ENV BIND_ADDRESS=0.0.0.0

EXPOSE 10000

ENTRYPOINT ["java", "-jar", "app.jar"]
