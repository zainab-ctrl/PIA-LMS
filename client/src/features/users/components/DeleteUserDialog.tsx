interface Props {

open:boolean;

onClose:
()=>void;

onConfirm:
()=>void;

}


const DeleteUserDialog = ({
open,
onClose,
onConfirm,

}:Props)=>{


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

Delete User

</h2>


<p className="
mt-2
text-gray-600
">

Are you sure you want to delete this user?

</p>


<div className="
flex
justify-end
gap-3
mt-6
">


<button

onClick={onClose}

className="
px-4
py-2
border
rounded
"

>

Cancel

</button>



<button

onClick={onConfirm}

className="
px-4
py-2
bg-red-600
text-white
rounded
"

>

Delete

</button>


</div>


</div>


</div>

);


};


export default DeleteUserDialog;