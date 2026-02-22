pipeline {
    agent any

    environment {
        IMAGE_NAME = "hossam1975/docker-k8s-project"
        TAG = "${BUILD_NUMBER}"
    }

    stages {

        stage('Checkout') {
            steps {
                git branch: 'main', url: 'https://github.com/hossam1975/docker-k8s-project.git'
            }
        }

        stage('Build Docker Image') {
            steps {
                sh docker build -t IMAGE:TAG -f path/to/Dockerfile path/to/context
            }
        }

        stage('Push Image') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub',
                usernameVariable: 'USER', passwordVariable: 'PASS')]) {
                    sh 'echo $PASS | docker login -u $USER --password-stdin'
                    sh 'docker push $IMAGE_NAME:$TAG'
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                sh 'helm upgrade --install myapp helm-chart --set image.tag=$TAG'
            }
        }
    }
}