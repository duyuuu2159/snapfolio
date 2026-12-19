#!/usr/bin/env node
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.resolve(root, file), "utf8").replace(/\r\n/g, "\n");
const output = path.resolve(process.argv[2] || path.join(root,"dist","snapfolio.html"));
if (path.extname(output).toLowerCase() !== ".html") throw Error("Choose a new .html file");
let count = 0;
const page = read("index.html")
  .replace(/<script src="(src\/[a-z]+\.js)"><\/script>/g, (_, file) => {
    count++;
    return "<script>\n" + read(file).replace(/<\/script/gi,"<\\/script") + "\n</script>";
  })
  .replace("<head>",() => "<head>\n<!--\n" + read("LICENSE") + "-->");
if (count !== 4 || /<script src=/.test(page)) throw Error("Not all scripts were inlined.");
fs.mkdirSync(path.dirname(output), {recursive:true});
fs.writeFileSync(output,page,{flag:"wx"});
console.log("Created",output,Buffer.byteLength(page),"bytes");
