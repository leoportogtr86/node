//importando o express
const express = require('express')

//inicializando o express
const app = express()


app.get('/', (req, res)=>{


    res.send({msg: "home"})



})

//passando parametro opcional para a url

app.get('/rota1/:parametro?', (req, res)=>{

    res.send({msg: "rota 1 => " + req.params.parametro})

    let parametro = req.params.parametro


    //checando a existencia do parametro

    if (parametro){


        console.log("parâmetro foi setado => " + parametro)
   
    } else {

        console.log("parâmetro não setado")
    }


})


app.get('/rota2', (req, res)=>{

    res.send({msg: "rota 2"})
})

app.get("/ola/:nome/:idade", (req, res)=>{

    //req => dados enviados pelo usuario
    //res resposta dada pelo servidor

    //req.params... meio de acessar os dados enviados pelo usuário

    let nome = req.params.nome
    let idade = req.params.idade

    res.type("text/plain").send(`Olá, ${nome}, você tem ${idade} anos.`)
})



app.get('/rota3', (req, res)=>{

    res.send({msg: "rota 3"})
})


app.get ("/cadastro", (req, res)=>{

    res.type("text/plain").send("Query params " + req.query['nome'])
})




if (require.main === module) app.listen(Number(process.env.PORT || 8080), process.env.HOST || "127.0.0.1", (err)=>{

    if (err){

        console.log(err)
    } else {

        console.log("servidor online")
    }
})
module.exports = app;
