import type { Iris } from './gaze.ts'

export interface Pose {
  gazeX:number; gazeY:number
  yaw:number; pitch:number; roll:number
  x:number; y:number; z:number
  blinkLeft:number; blinkRight:number; smile:number; surprise:number
  open:number; vowels:number[]
}
export type Face = Pose & { lipGate?:number; iris?:Iris }
export interface Voice { open:number; vowels:number[]; confidence:number }
