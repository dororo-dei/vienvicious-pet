using System;
using System.Runtime.InteropServices;
using System.Threading;
// The helper emits only key-activity and mouse-button booleans to the parent process.
class Input {
 [DllImport("user32.dll")] static extern short GetAsyncKeyState(int key);
 struct K { public int v,x,y; public K(int a,int b,int c){v=a;x=b;y=c;} }
 static K[] keys = {
  new K(0x1B,0,0),new K(0x70,2,0),new K(0x71,3,0),new K(0x72,4,0),new K(0x73,5,0),new K(0x74,7,0),new K(0x75,8,0),new K(0x76,9,0),new K(0x77,10,0),new K(0x78,12,0),new K(0x79,13,0),new K(0x7A,14,0),new K(0x7B,15,0),new K(0x2C,16,0),new K(0x91,17,0),new K(0x13,18,0),
  new K(0xC0,0,1),new K(0x31,1,1),new K(0x32,2,1),new K(0x33,3,1),new K(0x34,4,1),new K(0x35,5,1),new K(0x36,6,1),new K(0x37,7,1),new K(0x38,8,1),new K(0x39,9,1),new K(0x30,10,1),new K(0xBD,11,1),new K(0xBB,12,1),new K(0x08,14,1),
  new K(0x09,0,2),new K(0x51,1,2),new K(0x57,2,2),new K(0x45,3,2),new K(0x52,4,2),new K(0x54,5,2),new K(0x59,6,2),new K(0x55,7,2),new K(0x49,8,2),new K(0x4F,9,2),new K(0x50,10,2),new K(0xDB,11,2),new K(0xDD,12,2),new K(0xDC,14,2),
  new K(0x14,0,3),new K(0x41,1,3),new K(0x53,2,3),new K(0x44,3,3),new K(0x46,4,3),new K(0x47,5,3),new K(0x48,6,3),new K(0x4A,7,3),new K(0x4B,8,3),new K(0x4C,9,3),new K(0xBA,10,3),new K(0xDE,11,3),new K(0x0D,13,3),
  new K(0xA0,0,4),new K(0x5A,2,4),new K(0x58,3,4),new K(0x43,4,4),new K(0x56,5,4),new K(0x42,6,4),new K(0x4E,7,4),new K(0x4D,8,4),new K(0xBC,9,4),new K(0xBE,10,4),new K(0xBF,11,4),new K(0xA1,13,4),new K(0x26,17,4),
  new K(0xA2,0,5),new K(0x5B,1,5),new K(0xA4,2,5),new K(0x20,7,5),new K(0xA5,11,5),new K(0x5C,12,5),new K(0x5D,13,5),new K(0xA3,14,5),new K(0x25,16,5),new K(0x28,17,5),new K(0x27,18,5),
  new K(0x2D,16,1),new K(0x24,17,1),new K(0x21,18,1),new K(0x2E,16,2),new K(0x23,17,2),new K(0x22,18,2)
 };
 static void Main(string[] args){
  int parent;if(args.Length!=1||!int.TryParse(args[0],out parent))return;
  bool[] old=new bool[keys.Length];int ticks=0,oldLeft=-1,oldRight=-1;
  while(true){
   if(++ticks%125==0){try{if(System.Diagnostics.Process.GetProcessById(parent).HasExited)return;}catch{return;}}
   bool pressed=false;for(int i=0;i<keys.Length;i++){bool down=(GetAsyncKeyState(keys[i].v)&0x8000)!=0;if(down&&!old[i])pressed=true;old[i]=down;}
   int left=(GetAsyncKeyState(1)&0x8000)!=0?1:0,right=(GetAsyncKeyState(2)&0x8000)!=0?1:0;
   if(pressed||left!=oldLeft||right!=oldRight){Console.WriteLine((pressed?1:0)+","+left+","+right);Console.Out.Flush();oldLeft=left;oldRight=right;}
   Thread.Sleep(8);
  }
 }
}
