<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="branding">
        <span class="dot" />
        <h1>Cloud Resource Manager</h1>
      </div>
      <nav>
        <RouterLink to="/">
          Instances
        </RouterLink>
      </nav>
    </header>

    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #0f172a;
  color: #e2e8f0;
}
.app-header {
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #111827;
  border-bottom: 1px solid #1f2937;
}
.branding {
  display: flex;
  align-items: center;
  gap: 10px;
}
.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 12px #22c55e;
}
.app-main {
  flex: 1;
  padding: 24px;
}
a {
  color: #38bdf8;
  text-decoration: none;
  font-weight: 600;
}
a:hover {
  text-decoration: underline;
}
</style>

