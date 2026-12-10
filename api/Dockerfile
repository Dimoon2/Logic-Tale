FROM swipl:stable

WORKDIR /app

COPY api/ /app/api/
COPY stories/ /app/stories/

ENV PORT=10000
EXPOSE 10000

CMD ["swipl", "api/main.pl"]