import {defineConfig,loadEnv} from 'vite';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig(({mode})=>{const env=loadEnv(mode,process.cwd(),'');return {root:'frontend',envDir:'..',base:env.VITE_BASE_PATH||'/',plugins:[tailwindcss()],server:{host:'127.0.0.1',port:5173,strictPort:true},build:{outDir:'../dist',emptyOutDir:true}};});
