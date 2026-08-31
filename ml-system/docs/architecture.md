# ML System Architecture
Browser dashboard -> API gateway -> service layer -> model registry
                                     -> feature store
                                     -> training scheduler -> workers
                                     -> monitoring -> alerts
Artifacts are versioned and linked to datasets, experiments and model versions.
