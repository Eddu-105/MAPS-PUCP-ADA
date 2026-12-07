import {defineConfig} from '@playwright/test';
const baseURL = `http://127.0.0.1:${process.env.PORT || 4173}`;
export default defineConfig({testDir:'./tests/browser',fullyParallel:false,reporter:[['list'],['./scripts/evidence-reporter.js']],use:{baseURL,headless:true},webServer:{command:'npm start',url:baseURL,reuseExistingServer:!process.env.CI},projects:[{name:'chromium',use:{browserName:'chromium'}}]});
