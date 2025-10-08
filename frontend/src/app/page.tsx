'use client'
import dynamic from "next/dynamic";
const Mainwrapper=dynamic(()=>import("./walletdynamic/page"),{
  ssr:false
})
export default function Home(){
  return (
    <div className="bg-white min-h-screen">
      <Mainwrapper/>

    </div>
  );
}
