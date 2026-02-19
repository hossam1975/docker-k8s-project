#!/bin/sh

# Build Docker images
echo "Building Docker images..."
docker build -t voting-frontend:latest ./frontend/
docker build -t voting-backend:latest ./backend/
docker build -t redis-custom:latest ./redis/
docker build -t postgres-custom:latest postgres/

echo "Deploying to Kubernetes..."

# Create namespace
kubectl apply -f ./k8s/00-namespace.yaml

# Create ConfigMap and Secret
kubectl apply -f ./k8s/01-configmap.yaml
kubectl apply -f ./k8s/02-secret.yaml

# Deploy databases
kubectl apply -f ./k8s/05-redis-deployment.yaml
kubectl apply -f ./k8s/06-postgres-deployment.yaml

# Wait for databases to be ready
echo "Waiting for databases to be ready..."
kubectl wait --for=condition=available --timeout=60s deployment/redis-deployment -n voting-app
kubectl wait --for=condition=available --timeout=60s deployment/postgres-deployment -n voting-app

# Deploy backend
kubectl apply -f ./k8s/04-backend-deployment.yaml

# Wait for backend
sleep 10

# Deploy frontend and services
kubectl apply -f ./k8s/03-frontend-deployment.yaml
kubectl apply -f ./k8s/07-services.yaml

# Deploy ingress and HPA
kubectl apply -f ./k8s/08-ingress.yaml
kubectl apply -f ./k8s/09-hpa.yaml

echo "Deployment complete!"
echo ""
echo "To access the application:"
echo "1. Add to /etc/hosts:"
echo "   $(minikube ip) voting-app.local"
echo ""
echo "2. Access via:"
echo "   Web: http://voting-app.local"
echo "   NodePort: http://$(minikube ip):30080"
echo ""
echo "3. View dashboard:"
echo "   minikube dashboard"
echo ""
echo "4. Check pods:"
echo "   kubectl get pods -n voting-app"
