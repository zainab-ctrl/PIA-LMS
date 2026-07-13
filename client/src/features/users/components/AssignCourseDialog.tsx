import {
useState,
} from "react";


interface Props {

open:boolean;

userId:number|null;

onClose:
()=>void;

onAssign:
(
courseId:string
)=>void;

}



const AssignCourseDialog = ({
open,
onClose,
onAssign,
userId,

}:Props)=>{


const [
courseId,
setCourseId
]=useState("");



if(!open)
return null;



return (

<div className="
fixed
inset-0
bg-black/40
flex
items-center
justify-center
">


<div className="
bg-white
rounded-xl
p-6
w-96
">


<h2 className="
text-lg
font-semibold
">

Assign Course

</h2>


<p className="
text-sm
text-gray-500
mt-1
">

User ID: {userId}

</p>



<select

value={courseId}

onChange={
e =>
setCourseId(
e.target.value
)
}

className="
border
rounded
p-2
w-full
mt-4
"

>


<option value="">
Select Course
</option>


<option value="1">
React Fundamentals
</option>


<option value="2">
Leadership Training
</option>


<option value="3">
Safety Training
</option>


</select>



<div className="
flex
justify-end
gap-3
mt-6
">


<button

onClick={onClose}

className="
border
px-4
py-2
rounded
"

>

Cancel

</button>



<button

onClick={()=>
onAssign(courseId)
}

className="
bg-blue-600
text-white
px-4
py-2
rounded
"

>

Assign

</button>


</div>


</div>


</div>

);


};


export default AssignCourseDialog;