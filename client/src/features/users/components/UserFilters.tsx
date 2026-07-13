import type {
  UserRole,
  UserStatus,
} from "../types";


interface Props {

  search:string;

  setSearch:
    (value:string)=>void;


  role:
    UserRole | "ALL";

  setRole:
    (
      value:
      UserRole | "ALL"
    )=>void;



  status:
    UserStatus | "ALL";


  setStatus:
    (
      value:
      UserStatus | "ALL"
    )=>void;



  department:string;


  setDepartment:
    (
      value:string
    )=>void;


}



const UserFilters = ({
  search,
  setSearch,
  role,
  setRole,
  status,
  setStatus,
  department,
  setDepartment,

}:Props)=>{


return (

<div className="
flex
flex-wrap
gap-3
mb-5
">


<input

value={search}

onChange={
e =>
setSearch(
e.target.value
)
}

placeholder="
Search employee...
"

className="
border
rounded-lg
px-3
py-2
"

/>



<select

value={role}

onChange={
e =>
setRole(
e.target.value as any
)
}

className="
border
rounded-lg
px-3
py-2
"

>

<option value="ALL">
All Roles
</option>

<option value="ADMIN">
Admin
</option>

<option value="HR">
HR
</option>

<option value="INSTRUCTOR">
Instructor
</option>

<option value="EMPLOYEE">
Employee
</option>


</select>



<select

value={status}

onChange={
e =>
setStatus(
e.target.value as any
)
}

className="
border
rounded-lg
px-3
py-2
"

>

<option value="ALL">
All Status
</option>

<option value="ACTIVE">
Active
</option>

<option value="INACTIVE">
Inactive
</option>


</select>




<input

value={department}

onChange={
e =>
setDepartment(
e.target.value
)
}

placeholder="
Department
"

className="
border
rounded-lg
px-3
py-2
"

/>



</div>

);


};


export default UserFilters;