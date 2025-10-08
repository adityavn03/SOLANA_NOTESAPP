'use client'
import {ConnectionProvider,WalletProvider} from "@solana/wallet-adapter-react"
import {WalletModalProvider} from "@solana/wallet-adapter-react-ui";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import {PhantomWalletAdapter} from "@solana/wallet-adapter-wallets";
import "@solana/wallet-adapter-react-ui/styles.css"
import Frontendsmart from "../FEsmart/page";

const wallets=[new PhantomWalletAdapter()]
export default function Mainwrapper(){
    return(
        <ConnectionProvider endpoint="https://api.devnet.solana.com">
            <WalletProvider wallets={wallets}>
                <WalletModalProvider>
                    <div>
                        <div className="flex justify-between items-center  ">
                            <h1 className="text-2xl font-bold text-black">Note App</h1>
                            <WalletMultiButton/>
                        </div>
                        <div>
                            <Frontendsmart/>
                            
                        </div>
                    </div>
                </WalletModalProvider>

            </WalletProvider>

        </ConnectionProvider>
    )
}