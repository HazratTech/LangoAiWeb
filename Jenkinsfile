pipeline {
    agent any

    environment {
        LIGHTSAIL_IP = "13.201.135.30"
        SSH_CREDENTIALS_ID = "lightsail-ssh-key"
        REMOTE_BASE_DIR = "app"
    }

    stages {
        stage('Deploy Client') {
            steps {
                sshagent(credentials: [SSH_CREDENTIALS_ID]) {
                    sh """
                        ssh -o StrictHostKeyChecking=no ubuntu@${LIGHTSAIL_IP} '
                            # 1. Update Client Code
                            echo "⬇️ Pulling Client updates..."
                            cd ${REMOTE_BASE_DIR}/client
                            git pull origin main

                            # 2. Deploy ONLY Client
                            # We go to server folder because that is where docker-compose.prod.yml lives
                            echo "🚀 Building Client..."
                            cd ../server
                            docker compose -f docker-compose.prod.yml up -d --build client
                            
                            # 3. Cleanup
                            docker image prune -f
                        '
                    """
                }
            }
        }
    }
}
