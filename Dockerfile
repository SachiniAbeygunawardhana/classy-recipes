# ---- Build: compiles the React app (with its own Node) and the Spring Boot jar ----
FROM eclipse-temurin:17-jdk AS build
WORKDIR /app
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -q -B dependency:go-offline
COPY frontend/package.json frontend/package-lock.json frontend/
COPY frontend frontend
COPY src src
# Tests run locally before pushing (./mvnw package); skipping them keeps cloud builds fast.
RUN ./mvnw -q -B package -DskipTests

# ---- Run: small JRE image, non-root user ----
FROM eclipse-temurin:17-jre
WORKDIR /app
RUN useradd --system --uid 10001 app
COPY --from=build /app/target/cooking-recipes-*.jar app.jar
COPY data data
USER app
ENV SPRING_PROFILES_ACTIVE=prod \
    JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=70 -XX:+UseSerialGC -Xss512k -XX:TieredStopAtLevel=1"
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
