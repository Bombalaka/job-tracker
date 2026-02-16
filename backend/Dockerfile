# Build stage
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# Copy solution and project files
COPY JobTracker.sln ./
COPY JobTracker.Domain/JobTracker.Domain.csproj JobTracker.Domain/
COPY JobTracker.Application/JobTracker.Application.csproj JobTracker.Application/
COPY JobTracker.Infrastructure/JobTracker.Infrastructure.csproj JobTracker.Infrastructure/
COPY JobTracker.API/JobTracker.API.csproj JobTracker.API/

# Restore dependencies
RUN dotnet restore JobTracker.API/JobTracker.API.csproj

# Copy all source and build
COPY . .
RUN dotnet build JobTracker.API/JobTracker.API.csproj -c Release -o /app/build

# Publish stage
FROM build AS publish
RUN dotnet publish JobTracker.API/JobTracker.API.csproj -c Release -o /app/publish

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime
WORKDIR /app
COPY --from=publish /app/publish .
EXPOSE 5000
ENV ASPNETCORE_URLS=http://+:5000
ENTRYPOINT ["dotnet", "JobTracker.API.dll"]
