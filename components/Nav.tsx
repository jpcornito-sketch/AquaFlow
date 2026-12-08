import Link from "next/link";
export default function Nav({admin=false}:{admin?:boolean}) {
  return <header className="nav"><Link href="/" style={{fontWeight:900,fontSize:22,color:"#087f9b"}}>💧 AquaFlow</Link><nav style={{display:"flex",gap:16,alignItems:"center",flexWrap:"wrap",fontSize:14}}>{admin ? <><Link href="/admin">Dashboard</Link><Link href="/admin/reservations">Reservations</Link><Link href="/admin/announcements">Announcements</Link></> : <><Link href="/customer">My dashboard</Link><Link href="/customer/reservations">Reservations</Link><Link href="/customer/announcements">Announcements</Link></>}<Link href="/login">Sign in</Link></nav></header>;
}
