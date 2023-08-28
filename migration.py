import os

os.system('yarn schema:drop')
os.system('yarn migration:run')
os.system('yarn seed:run')
