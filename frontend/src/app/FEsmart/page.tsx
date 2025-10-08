'use client'
import { AnchorProvider,Program } from "@coral-xyz/anchor"
import { useWallet,useConnection } from "@solana/wallet-adapter-react"
import { PublicKey,SystemProgram } from "@solana/web3.js"
import { useState,useEffect } from "react"
import idl from "../Notesapp.json";
import { bytes } from "@coral-xyz/anchor/dist/cjs/utils"
import { buffer } from "stream/consumers"
import { BN } from "bn.js"

export default function Frontendsmart(){
    const PROGRAM_ID = new PublicKey("4e33y8ed41p2Ce7bJ5a3gkMSTrzsZ1wkPzghPpzqeEMb");
    const [note,setnote]=useState<any[]>([]);
    const [title,settitle]=useState("");
    const [content,setcontent]=useState("");
    const {connection}=useConnection();
    const [transaction,settransaction]=useState();
    const [updatetittle,setupdatetittle]=useState("");
    const [updatecontent,setupdatecontent]=useState("");
    const [deletetittle,setdeletetittle]=useState("");


    const wallet=useWallet();
    
    const getProgram=()=>{
        if(!wallet.publicKey || !wallet.signTransaction) return null;
        const provider=new AnchorProvider(connection,wallet as any,{});
        return new Program(idl as any ,provider)
    }

    const getpdaaddress=(tittle:String)=>{
        if (!wallet.publicKey) {
            throw new Error("Wallet not connected");
        }
        const [noteaddress]=PublicKey.findProgramAddressSync(
            [Buffer.from("notes"),wallet.publicKey?.toBuffer(),Buffer.from(tittle)],
            PROGRAM_ID

        );
        return noteaddress;

    }

    const loadnote=async()=>{
        if(!wallet.publicKey) return null
        try{
            const program=getProgram() as any;

            const notes=await program?.account.note.all([  //it return all author notes 
                {       
                   memcmp:{
                    offset:8,
                    bytes:wallet.publicKey.toBase58()    // bytes feild itself expect the array of bytes or base58 throught the rpc connection it self would able to convert it into raw bytes
                   },
                },
            ]); 
            setnote(notes);
        }
        catch(error){
            console.log(`error ${error}`);

        }
    }


    const createnote=async()=>{
        const program=getProgram() as any;
        const pda=getpdaaddress(title);
        if (!wallet.publicKey) {
            console.error("Wallet not connected");
            return;
        }

        const tx=await program?.methods.createnote(title,content).accounts({
            note:pda,
            author:wallet.publicKey,
            System_program:SystemProgram.programId,
        }).rpc();
        settransaction(tx);

        settitle("");
        setcontent("");
        await loadnote();

    }
    const updatenote=async(note:any)=>{
        if(!wallet.publicKey) return null
        const program=getProgram() as any;
        const pda=getpdaaddress(updatetittle);
        await program?.methods.updatecontent(updatetittle,updatecontent).accounts({
            note:pda,
            author:wallet.publicKey,
        }).rpc()
        await loadnote();

        
    }

    const deleteNote = async (note: any) => {
      const program = getProgram();
      if (!program) return;

      const noteAddress = getpdaaddress(deletetittle);
      console.log(noteAddress)
      if (!wallet.publicKey) return null

      await program?.methods
        .deletenote(deletetittle)
        .accounts({ note:noteAddress, author:wallet.publicKey })
        .rpc();

      await loadnote();
    };
     useEffect(() => {
    if (wallet.connected) {
      loadnote();
    }
  }, [wallet.connected]);

    return(
        <div>
            <h2>create new note</h2>
            <input type="text" value={title} placeholder="tittle" onChange={(e)=>{settitle(e.target.value)}}/>
             <br />
            <textarea
                value={content}
                placeholder="Content"
                onChange={(e) => setcontent(e.target.value)}
            />
            {transaction}
            {note?.map((note:any,index)=>{ 
                return (
                    <div key={index}>
                    <h1>{note.account.tittle}</h1>
                    <p>{note.account.content}</p>
                    <p>
                       Created At:{" "} {note.account.createAt && note.account.createAt.toNumber
                        ? new Date(note.account.createAt.toNumber() * 1000).toLocaleString()
                        : "Invalid Date"}
                    </p>
                    <p>
                        Updated At:{" "}
                        {note.account.updatedAt.toNumber ? new Date(note.account.updatedAt.toNumber()*1000).toLocaleString():"Invalid date"}

                    </p>
                    </div>
                );
                })}

        
            <br/>
            <button onClick={createnote}>Create Note</button>
            <br/>
            <h1>Update the pda account </h1>
            <input type="text" placeholder="update" value={updatetittle} onChange={(e)=>setupdatetittle(e.target.value)}/>
            <input type="text" placeholder="content" value={updatecontent} onChange={(e)=>setupdatecontent(e.target.value)}/>
            <button onClick={updatenote}>update the note</button>
            <h1>Delete Pda account itself</h1>
            <input type="text" value={deletetittle} onChange={(e)=>setdeletetittle(e.target.value)}/>
            <button onClick={deleteNote}>delete the note</button>


        </div>
    )
};