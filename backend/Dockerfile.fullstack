FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY backend/pom.xml backend/pom.xml
COPY backend/src backend/src
COPY frontend/dist frontend/dist
RUN mvn -B -f backend/pom.xml package -DskipTests
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /src/backend/target/smartprep-2.0.0.jar /app/smartprep.jar
ENV BIND_ADDRESS=0.0.0.0 PORT=5000 DATA_DIR=/app/data
EXPOSE 5000
ENTRYPOINT ["java","-jar","/app/smartprep.jar"]
