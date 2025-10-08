use anchor_lang::prelude::*;
declare_id!("4e33y8ed41p2Ce7bJ5a3gkMSTrzsZ1wkPzghPpzqeEMb");
#[program]
pub mod Notesapp{
    use super::*;
    use anchor_lang::prelude::{Clock, SolanaSysvar};

    pub fn createnote(ctx:Context<Createnote>,tittle:String,content:String)->Result<()>{
        let account_note: &mut Account<'_, Note>=&mut ctx.accounts.note;
        let clock=Clock::get()?;
        require!(tittle.len()<=95,NotesError::TittleTooLong);
        require!(tittle.len()>=0,NotesError::TittleEmpty);
        require!(content.len()<=999,NotesError::ContentTooLong);
        require!(tittle.len()>=0,NotesError::ContnentEmpty);
        account_note.author=ctx.accounts.author.key();
        account_note.tittle=tittle;
        account_note.content=content;
        account_note.create_at=clock.unix_timestamp;
        account_note.updated_at=clock.unix_timestamp;
        msg!("notes is created and it tittle is {} and the contents are {}",account_note.tittle,account_note.content);
        Ok(())
    }
    pub fn updatecontent(ctx:Context<UpdateContent>,tittle:String,content:String)->Result<()>{
        let update_account=&mut ctx.accounts.note;
        let clock=Clock::get()?;
        require!(content.len()<=999,NotesError::ContentTooLong);
        require!(content.len()>=0,NotesError::ContnentEmpty);
        update_account.content=content;
        update_account.updated_at=clock.unix_timestamp;

        Ok(())
    }
    pub fn deletenote(ctx:Context<DeleteNote>,tittle:String)->Result<()>{
        let delete_account=&ctx.accounts.note;
        require!(delete_account.author==ctx.accounts.author.key(),NotesError::UnAuthorized);

        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(tittle:String)]
pub struct Createnote<'info>{
    #[account(init,payer=author,space=8+Note::INIT_SPACE,seeds=[b"notes",author.key().as_ref(),tittle.as_bytes()],bump)]
    pub note:Account<'info,Note>,
    #[account(mut)]
    pub author:Signer<'info>,
    pub system_program:Program<'info,System>
}
#[derive(Accounts)]
#[instruction(tittle:String)]
pub struct UpdateContent<'info>{
    #[account(mut,seeds=[b"notes",author.key().as_ref(),tittle.as_bytes()],bump)]
    pub note:Account<'info,Note>,
    #[account(mut)]
    pub author:Signer<'info>
}
#[derive(Accounts)]
#[instruction(tittle:String)]
pub struct DeleteNote<'info>{
    #[account(mut,seeds=[b"notes",author.key.as_ref(),tittle.as_bytes()],bump,close=author)]
    pub note:Account<'info,Note>,
    #[account(mut)]
    pub author:Signer<'info>,
}

#[account]
#[derive(InitSpace)]
pub struct Note{
    pub author:Pubkey,
    #[max_len(100)]
    pub tittle:String,
    #[max_len(1000)]
    pub content:String,
    pub create_at:i64,
    pub updated_at:i64,
 }

 #[error_code]
 pub enum NotesError{
    #[msg("tittle is too reduce the tittle ")]
    TittleTooLong,
    #[msg("content is too long ")]
    ContentTooLong,
    #[msg("tittle is empty")]
    TittleEmpty,
    #[msg("tittle is empty")]
    ContnentEmpty,
    #[msg("UNauthorized")]
    UnAuthorized,
    
 }