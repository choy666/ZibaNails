$env:DATABASE_URL="postgresql://neondb_owner:npg_kxPyMn1rO5Gl@ep-wild-credit-am9axdw9-pooler.c-5.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require"
$env:NODE_OPTIONS="--no-deprecation"
cmd /c "echo Y | npx drizzle-kit push:pg 2>&1"
