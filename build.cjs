'use strict';
const path=require('node:path');
const fs=require('node:fs');
const {spawnSync}=require('node:child_process');
if(process.platform!=='win32'){console.error('이 프로그램은 Windows에서 실행해야 합니다.');process.exit(1)}
const compiler=path.join(process.env.WINDIR,'Microsoft.NET','Framework64','v4.0.30319','csc.exe');
if(!fs.existsSync(compiler)){console.error('Windows .NET Framework C# 컴파일러를 찾지 못했습니다.');process.exit(1)}
const result=spawnSync(compiler,['/nologo','/target:exe','/optimize+',`/out:${path.join(__dirname,'input.exe')}`,path.join(__dirname,'input.cs')],{stdio:'inherit',windowsHide:true});
if(result.error){console.error(result.error.message);process.exit(1)}
process.exit(result.status??1);
