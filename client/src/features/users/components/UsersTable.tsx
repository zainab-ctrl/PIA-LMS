import type {
  User,
} from "../types";


interface Props {
  users: User[];

  onEdit:
    (user:User)=>void;

  onDelete:
    (id:number)=>void;
}



const UsersTable = ({
  users,
  onEdit,
  onDelete,

}:Props)=>{


return (

<div className="
overflow-x-auto
rounded-xl
border
">


<table className="
w-full
text-sm
">


<thead className="
bg-gray-100
">

<tr>

<th className="p-3 text-left">
Employee ID
</th>

<th className="p-3 text-left">
Name
</th>

<th className="p-3 text-left">
Email
</th>

<th className="p-3 text-left">
Department
</th>

<th className="p-3 text-left">
Designation
</th>

<th className="p-3 text-left">
Role
</th>

<th className="p-3 text-left">
Status
</th>

<th className="p-3 text-left">
Courses
</th>

<th className="p-3 text-left">
Certificates
</th>

<th className="p-3 text-left">
Address
</th>

<th className="p-3 text-left">
Contact
</th>

<th className="p-3 text-left">
Created
</th>

<th className="p-3">
Actions
</th>

</tr>

</thead>


<tbody>


{
users.map(user=>(

<tr
key={user.id}
className="
border-t
"
>


<td className="p-3">
{user.employeeId}
</td>


<td className="p-3 font-medium">
{user.name}
</td>


<td className="p-3">
{user.email}
</td>


<td className="p-3">
{user.department}
</td>


<td className="p-3">
{user.designation}
</td>


<td className="p-3">
{user.role}
</td>


<td className="p-3">

<span
className={`
px-2
py-1
rounded-full
text-xs
${
user.status==="ACTIVE"
?
"bg-green-100 text-green-700"
:
"bg-red-100 text-red-700"
}
`}
>

{user.status}

</span>

</td>


<td className="p-3">
{user.coursesAssigned}
</td>


<td className="p-3">
{user.certificates}
</td>

<td className="p-3">
{user.address || "—"}
</td>

<td className="p-3">
{user.contactNumber ?? user.contactnumber ?? "—"}
</td>

<td className="p-3">
{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
</td>

<td className="
p-3
flex
gap-2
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


</td>



</tr>


))

}



</tbody>


</table>


</div>

);

};


export default UsersTable;