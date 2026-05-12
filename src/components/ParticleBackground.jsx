import Particles from "react-tsparticles";

export default function ParticleBackground(){

  return(

    <Particles

      options={{

        background:{
          color:"transparent"
        },

        particles:{

          number:{
            value:60
          },

          color:{
            value:"#00ff88"
          },

          links:{
            enable:true,
            color:"#00ff88"
          },

          move:{
            enable:true,
            speed:1
          },

          size:{
            value:2
          }

        }

      }}

    />
  );
}
