pipeline {
    agent any

    environment {
        DOCKER_IMAGE = "zesty-weather-app"
        CONTAINER_NAME = "zesty-weather-app"
    }

    stages {
        stage('Clone Repository') {
            steps {
                echo 'Pulling code from GitHub...'
            }
        }

        stage('Secure Secret Injection') {
            steps {
                withCredentials([string(credentialsId: 'weather-key', variable: 'KEY')]) {
                    echo 'Injecting protected secret into source code...'
                    powershell """
                        \$content = Get-Content "\$env:WORKSPACE\\script.js" -Raw
                        \$content = \$content.Replace('__API_KEY_PLACEHOLDER__', \$env:KEY)
                        Set-Content "\$env:WORKSPACE\\script.js" \$content
                    """
                }
            }
        }

        stage('Verify Injection') {
            steps {
                powershell """
                    \$content = Get-Content "\$env:WORKSPACE\\script.js" -Raw
                    if (\$content -match '__API_KEY_PLACEHOLDER__') {
                        Write-Error 'Injection FAILED - placeholder still present!'
                        exit 1
                    } else {
                        Write-Host 'Injection SUCCESS - placeholder replaced!'
                    }
                """
            }
        }

        stage('Build Docker Image') {
            steps {
                echo "Building image: ${DOCKER_IMAGE}"
                bat "docker build -t ${DOCKER_IMAGE} ."
            }
        }

        stage('Deploy') {
            steps {
                echo 'Deploying to Port 8081...'
                bat "docker stop ${CONTAINER_NAME} || exit 0"
                bat "docker rm ${CONTAINER_NAME} || exit 0"
                bat "docker run -d --name ${CONTAINER_NAME} -p 8081:80 ${DOCKER_IMAGE}"
                echo "App Live at: http://localhost:8081"
            }
        }
    }

    post {
        success { echo '✅ Pipeline Success! App running at http://localhost:8081' }
        failure { echo '❌ Pipeline Failed! Check logs above.' }
    }
}