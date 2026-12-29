FROM node:24-bookworm-slim AS ui
WORKDIR /ui
COPY package*.json ./
RUN npm ci
COPY src ./src
COPY public ./public
COPY index.html vite.config.js ./
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY backend/IsleOfSecretsApi.csproj ./
RUN dotnet restore IsleOfSecretsApi.csproj
COPY backend/ ./
COPY --from=ui /ui/dist/ ./wwwroot/
RUN dotnet publish IsleOfSecretsApi.csproj --no-restore -c Release -o /out && rm -f /out/appsettings.Development.json

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /out/ ./
ENV ASPNETCORE_ENVIRONMENT=Production ASPNETCORE_HTTP_PORTS=8080
USER app
EXPOSE 8080
ENTRYPOINT ["dotnet","IsleOfSecretsApi.dll"]
