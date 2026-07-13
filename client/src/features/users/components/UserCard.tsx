import type {
 User,
} from "../types";


interface Props {

user:User;

onEdit:
(user:User)=>void;

onDelete:
(id:number)=>void;

}



const UserCard = ({
user,
onEdit,
onDelete,

}:Props)=>{


return (

<div className="
border
rounded-xl
p-4
bg-white
shadow-sm
">


<div className="
flex
justify-between
">


<div>

<h3 className="
font-semibold
">

{user.name}

</h3>


<p className="
text-sm
text-gray-500
">

{user.email}

</p>

</div>


<span className="
text-xs
">

{user.status}

</span>


</div>



<div className="
mt-3
space-y-1
text-sm
">


<p>
ID: {user.employeeId}
</p>

<p>
Role: {user.role}
</p>

<p>
Department:
{user.department}
</p>

<p>
Courses:
{user.coursesAssigned}
</p>


</div>



<div className="
mt-4
flex
gap-3
">


<button

onClick={()=>
onEdit(user)
}

className="
text-green-600
"
>
Edit
</button>


<button

onClick={()=>
onDelete(user.id)
}

className="
text-red-600
"
>
Delete
</button>


</div>


</div>

);


};


export default UserCard;