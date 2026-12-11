import { ImageResponse } from "next/og";

export const runtime = "edge";

/** Vista social de la página editorial (sin modificar la foto original del sitio). */
export async function GET() {
  return new ImageResponse(
    (
      <div style={{
        display:"flex", width:"1200px",height:"630px",color:"#f7f4ec",
        backgroundColor:"#151716",fontFamily:"sans-serif",overflow:"hidden"
      }}>
        <div style={{
          display:"flex",flexDirection:"column",height:"630px",width:"730px",
          padding:"49px 45px 36px 60px",position:"relative",justifyContent:"space-between",
          backgroundColor:"#151716"
        }}>
          <div style={{display:"flex",flexDirection:"column"}}>
            <div style={{fontSize:25,letterSpacing:3,color:"#f3f1ea",fontWeight:600}}>REI SÁNCHEZ</div>
            <div style={{fontSize:13,letterSpacing:3,color:"#bdc8b5",marginTop:8}}>DIRECCIÓN EJECUTIVA</div>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:23}}>
            <div style={{fontSize:53,lineHeight:1.08,fontWeight:400,letterSpacing:-1.5,color:"#f4f0e9"}}>
              Dirección ejecutiva para transformar empresas independientes.
            </div>
            <div style={{fontSize:34,lineHeight:1.17,fontWeight:600,color:"#cddcb2"}}>
              Fortalecemos su rentabilidad sin perder lo que las hace únicas.
            </div>
          </div>
          <div style={{fontSize:14,letterSpacing:3,color:"#cddcb2",fontWeight:600}}>
            SIMPLIFICAR PARA TRANSFORMAR.
          </div>
        </div>
        <div style={{display:"flex",position:"relative",width:"470px",height:"630px",overflow:"hidden"}}>
          <img
            src="https://direccion-ejecutiva-demo.vercel.app/revision-direccion-base.webp"
            width={1250} height={703}
            style={{position:"absolute",right:-45,top:-85,width:1250,height:703,maxWidth:"none"}}
          />
          <div style={{
            position:"absolute",top:0,left:0,width:110,height:630,
            background:"linear-gradient(90deg, #151716 0%, rgba(21,23,22,0) 100%)"
          }}/>
        </div>
      </div>
    ),
    {
      width:1200, height:630,
      headers: {"Cache-Control":"public, max-age=3600, s-maxage=3600"}
    }
  );
}
