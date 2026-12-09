FROM swipl:stable

WORKDIR /app

COPY api/ /app/api/

ENV PORT=10000
EXPOSE 10000

CMD ["swipl", "api/main.pl"]
