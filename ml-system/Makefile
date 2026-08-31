.PHONY: install start test build docker-build docker-run

install:
	npm install

start:
	npm start

dev:
	npm run dev

test:
	npm test

build:
	npm run build

docker-build:
	docker build -t ml-system .

docker-run:
	docker run -p 4173:4173 ml-system

help:
	@echo "ML System: make install|start|test|build|docker-build|docker-run"

