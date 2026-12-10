import {build,context} from "esbuild";
import {cpSync,rmSync,mkdirSync} from "node:fs";
const source=process.env.SOURCE||"supabase";
const watch=process.argv.includes("--watch");
rmSync("dist",{recursive:true,force:true});mkdirSync("dist",{recursive:true});
cpSync("public","dist",{recursive:true});
if(source!=="preview")rmSync("dist/preview-stories.json",{force:true});
const opts={entryPoints:{main:"src/main.jsx"},bundle:true,minify:!watch,outdir:"dist",
  loader:{".js":"jsx"},jsx:"automatic",target:["es2019"],
  define:{__SOURCE__:JSON.stringify(source),"process.env.NODE_ENV":'"production"'},logLevel:"info"};
if(watch){const c=await context(opts);await c.watch()}else await build(opts);
