import { InteractiveGrid } from "@/components/ui/interactive-grid";

export default function InteractiveGridDemo() {
  return (
    <div style={{position:"relative", display:"grid", placeItems:"center", minHeight:320}}>
      <p style={{zIndex:1}}>Move your pointer</p>
      <InteractiveGrid cellSize={40} style={{maskImage:"radial-gradient(400px circle at center,white,transparent)"}} />
    </div>
  );
}
