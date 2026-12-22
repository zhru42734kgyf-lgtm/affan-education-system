import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { initialStudents, type Mark, type Student } from '@/data/fixtures'
import { supabase, supabaseReady } from '@/lib/supabase'

export type StudentInput = Omit<Student, 'id' | 'classId'>
type SchoolStore = {
 studentsIn:(classId:string)=>Student[]; addStudent:(classId:string,input:StudentInput)=>void; updateStudent:(id:string,input:StudentInput)=>void; removeStudent:(id:string)=>void; restoreStudent:(student:Student)=>void;
 getMark:(studentId:string,date:string,openDay:string)=>Mark|undefined; setMark:(studentId:string,date:string,mark:Mark)=>void; clearMarks:(studentIds:string[],date:string)=>void; fillPresent:(studentIds:string[],date:string)=>void
}
const SchoolContext=createContext<SchoolStore|null>(null)
const markKey=(studentId:string,date:string)=>`${studentId}|${date}`
const fromDb=(r:any):Student=>({id:r.id,classId:r.class_id,roll:r.roll,name:r.name,guardian:r.guardian??'',phone:r.phone??'',dob:r.dob??'',address:r.address??'',admissionNo:r.admission_no??'',notes:r.notes??''})
const toDb=(classId:string,s:StudentInput)=>({class_id:classId,roll:s.roll,name:s.name,guardian:s.guardian,phone:s.phone,dob:s.dob||null,address:s.address,admission_no:s.admissionNo,notes:s.notes})
export function SchoolProvider({children}:{children:React.ReactNode}){
 const [students,setStudents]=useState<Student[]>([]); const [marks,setMarks]=useState<Record<string,Mark>>({}); const [session,setSession]=useState<any>(null); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [authError,setAuthError]=useState('');
 useEffect(()=>{ if(!supabase||!supabaseReady)return; supabase.auth.getSession().then(({data})=>setSession(data.session)); const {data}=supabase.auth.onAuthStateChange((_event,next)=>setSession(next)); return()=>data.subscription.unsubscribe() },[]);
 useEffect(()=>{ if(!supabase||!supabaseReady||!session)return; let alive=true;
  const load=async()=>{const {data,error}=await supabase!.from('students').select('*').order('roll'); if(!error&&alive)setStudents((data??[]).map(fromDb)); const a=await supabase!.from('attendance').select('*');if(!a.error&&alive)setMarks(Object.fromEntries((a.data??[]).map(x=>[markKey(x.student_id,x.attendance_date),x.mark as Mark])))};
  load(); const channel=supabase.channel('school-live').on('postgres_changes',{event:'*',schema:'public',table:'students'},load).on('postgres_changes',{event:'*',schema:'public',table:'attendance'},load).subscribe();return()=>{alive=false;supabase!.removeChannel(channel)}
 },[])
 const store=useMemo<SchoolStore>(()=>({
  studentsIn:id=>students.filter(s=>s.classId===id).sort((a,b)=>a.roll-b.roll),
  addStudent:(classId,input)=>{if(!supabase){alert('Database configure nahi hai. .env settings karein.');return} void supabase.from('students').insert(toDb(classId,input)).then(({error})=>{if(error)alert(error.message)})},
  updateStudent:(id,input)=>{if(!supabase)return;void supabase.from('students').update({...input,admission_no:input.admissionNo,dob:input.dob||null}).eq('id',id).then(({error})=>{if(error)alert(error.message)})},
  removeStudent:id=>{if(!supabase)return;void supabase.from('students').delete().eq('id',id).then(({error})=>{if(error)alert(error.message)})},
  restoreStudent:student=>{if(!supabase)return;void supabase.from('students').insert(toDb(student.classId,student)).then(({error})=>{if(error)alert(error.message)})},
  getMark:(studentId,date,openDay)=>marks[markKey(studentId,date)],
  setMark:(studentId,date,mark)=>{if(!supabase)return;setMarks(a=>({...a,[markKey(studentId,date)]:mark}));void supabase.from('attendance').upsert({student_id:studentId,attendance_date:date,mark,updated_at:new Date().toISOString()},{onConflict:'student_id,attendance_date'}).then(({error})=>{if(error)alert(error.message)})},
  clearMarks:(ids,date)=>{if(!supabase)return;setMarks(a=>{const n={...a};ids.forEach(id=>delete n[markKey(id,date)]);return n});void supabase.from('attendance').delete().in('student_id',ids).eq('attendance_date',date)},
  fillPresent:(ids,date)=>{if(!supabase)return;setMarks(a=>({...a,...Object.fromEntries(ids.map(id=>[markKey(id,date),'P']))}));void supabase.from('attendance').upsert(ids.map(student_id=>({student_id,attendance_date:date,mark:'P'})),{onConflict:'student_id,attendance_date'})}
 }),[students,marks])
 if(!supabaseReady||!supabase)return <div className="min-h-screen grid place-items-center bg-slate-50 p-6"><div className="max-w-md rounded-2xl bg-white p-8 shadow-xl"><h1 className="text-2xl font-bold text-slate-900">Affan Education System</h1><p className="mt-3 text-slate-600">Live database setup required. Add Supabase project URL and anon key to Netlify environment variables, then redeploy.</p><p className="mt-4 text-sm text-slate-500">Student records are not stored locally in this version.</p></div></div>;
 if(!session)return <div className="min-h-screen grid place-items-center bg-slate-50 p-6"><form onSubmit={async e=>{e.preventDefault();setAuthError('');const {error}=await supabase!.auth.signInWithPassword({email,password});if(error)setAuthError(error.message)}} className="w-full max-w-md space-y-4 rounded-2xl border bg-white p-8 shadow-xl"><div><p className="text-sm font-semibold text-blue-600">AFFAN EDUCATION SYSTEM</p><h1 className="mt-2 text-3xl font-bold text-slate-900">Teacher Login</h1><p className="mt-2 text-slate-500">School staff ke account se sign in karein.</p></div><Input type="email" required placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)}/><Input type="password" required placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)}/>{authError&&<p className="text-sm text-red-600">{authError}</p>}<Button className="w-full" type="submit">Sign in</Button><p className="text-xs text-slate-500">New account signup is disabled. School admin must create staff accounts.</p></form></div>;
 return <SchoolContext.Provider value={store}>{children}</SchoolContext.Provider>
}
export function useSchool(){const store=useContext(SchoolContext);if(!store)throw new Error('useSchool must be used inside SchoolProvider');return store}
