# pentaho/Dockerfile
FROM ubuntu:20.04

# Variables d'environnement
ENV PDI_HOME=/opt/pentaho/data-integration
ENV KETTLE_HOME=/opt/pentaho
ENV PATH="$PDI_HOME:$PATH"

# Installation des dépendances
RUN apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y \
    wget \
    unzip \
    openjdk-11-jre-headless \
    && rm -rf /var/lib/apt/lists/*

# Téléchargement et extraction de Pentaho PDI 9.5.0.0-860 (version plus récente)
RUN mkdir -p /opt/pentaho && \
    wget -O /tmp/pdi-ce.zip https://sourceforge.net/projects/pentaho/files/Data%20Integration/9.5/pdi-ce-9.5.0.0-860.zip/download && \
    unzip -q /tmp/pdi-ce.zip -d /opt/pentaho && \
    mv /opt/pentaho/data-integration-*/* /opt/pentaho/data-integration/ && \
    rm -rf /opt/pentaho/data-integration-* /tmp/pdi-ce.zip && \
    chmod +x ${PDI_HOME}/*.sh

# Installation de wait-for-it
RUN wget -O /wait-for-it.sh https://raw.githubusercontent.com/vishnubob/wait-for-it/master/wait-for-it.sh && \
    chmod +x /wait-for-it.sh

# Création du répertoire pour les jobs
RUN mkdir -p ${KETTLE_HOME}/jobs

# Copie des fichiers de configuration
COPY jobs/ ${KETTLE_HOME}/jobs/

# Copie du script d'entrée
COPY scripts/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

WORKDIR ${KETTLE_HOME}
ENTRYPOINT ["/entrypoint.sh"]