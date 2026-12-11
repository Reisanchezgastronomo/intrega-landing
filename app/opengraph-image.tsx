import { ImageResponse } from "next/og";
export const runtime = "edge";
export const alt = "Dirección ejecutiva para transformar empresas independientes.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
const originalImage = "https://reisanchez-direccion-ejecutiva.netlify.app/direccion-ejecutiva-portada.webp";
export default function Image() {
 return new ImageResponse(
   <div style={{display:"flex",width:"100%",height:"100%",background:"#141615",color:"#f5f2ea",overflow:"hidden",fontFamily:"sans-serif"}}>
     <div style={{display:"flex",flexDirection:"column",justifyContent:"space-between",padding:"45px 20px 40px 58px",width:735,height:630,background:"#141615"}}>
       <div style={{display:"flex",flexDirection:"column",gap:10}}>
         <div style={{fontSize:26,fontWeight:700,letterSpacing:3}}>REI SÁNCHEZ</div>
         <div style={{fontSize:15,letterSpacing:2,color:"#b8cbb9"}}>DIRECCIÓN EJECUTIVA</div>
       </div>
       <div style={{display:"flex",flexDirection:"column",gap:28}}>
         <div style={{fontSize:48,lineHeight:1.1,fontWeight:500,letterSpacing:-1.7}}>Dirección ejecutiva para transformar empresas independientes.</div>
         <div style={{fontSize:32,lineHeight:1.19,fontWeight:600,color:"#cadcb2"}}>Fortalecemos su rentabilidad sin perder lo que las hace únicas.</div>
       </div>
       <div style={{fontSize:13,fontWeight:700,letterSpacing:2.4,color:"#b8cbb9"}}>SIMPLIFICAR PARA TRANSFORMAR.</div>
     </div>
     <div style={{position:"relative",display:"flex",width:465,height:630,overflow:"hidden"}}>
       <img src={originalImage} width={1130} height={636} style={{position:"absolute",left:-645,top:0,width:1130,height:636,maxWidth:"none"}} />
       <div style={{position:"absolute",left:0,top:0,width:90,height:630,background:"linear-gradient(to right, #141615, transparent)"}}/>
     </div>
   </div>,
   size
 );
}