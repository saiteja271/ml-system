CREATE TABLE datasets(id VARCHAR(32) PRIMARY KEY,name VARCHAR(200),rows_count BIGINT,features INT,status VARCHAR(30),quality DECIMAL(5,2),updated_at TIMESTAMP);
CREATE TABLE models(id VARCHAR(32) PRIMARY KEY,name VARCHAR(200),version VARCHAR(50),stage VARCHAR(30),accuracy DECIMAL(6,3),latency_ms INT,owner VARCHAR(100));
CREATE TABLE experiments(id VARCHAR(32) PRIMARY KEY,name VARCHAR(200),status VARCHAR(30),metric VARCHAR(100),owner VARCHAR(100),created_at TIMESTAMP);
CREATE TABLE training_jobs(id VARCHAR(32) PRIMARY KEY,name VARCHAR(200),status VARCHAR(30),gpu_count INT,progress INT,duration VARCHAR(40));
CREATE TABLE predictions(id VARCHAR(64) PRIMARY KEY,model_id VARCHAR(32),label VARCHAR(100),confidence DECIMAL(6,4),latency_ms INT,created_at TIMESTAMP);
