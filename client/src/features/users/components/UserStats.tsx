import type {
  User,
} from "../types";


interface Props {
  users: User[];
}


const UserStats = ({
  users,
}: Props) => {


  const total =
    users.length;


  const active =
    users.filter(
      user =>
        user.status === "ACTIVE"
    ).length;



  const hrUsers =
    users.filter(
      user =>
        user.role === "HR"
    ).length;



  const admins =
    users.filter(
      user =>
        user.role === "ADMIN"
    ).length;



  const employees =
    users.filter(
      user =>
        user.role === "EMPLOYEE"
    ).length;



  const expired =
    users.filter(
      user =>
        user.certificates === 0
    ).length;



  const cards = [
    {
      title:"Total Employees",
      value:total,
    },
    {
      title:"Active Users",
      value:active,
    },
    {
      title:"HR Users",
      value:hrUsers,
    },
    {
      title:"Admins",
      value:admins,
    },
    {
      title:"Employees",
      value:employees,
    },
    {
      title:"Expired Certifications",
      value:expired,
    },
  ];



  return (

    <div className="
      grid
      grid-cols-2
      md:grid-cols-3
      xl:grid-cols-6
      gap-4
    ">

      {cards.map(card => (

        <div
          key={card.title}
          className="
            rounded-xl
            border
            bg-white
            p-4
            shadow-sm
          "
        >

          <p className="
            text-sm
            text-gray-500
          ">
            {card.title}
          </p>


          <h3 className="
            mt-2
            text-2xl
            font-bold
          ">
            {card.value}
          </h3>


        </div>

      ))}


    </div>

  );
};


export default UserStats;